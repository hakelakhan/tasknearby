import { useState, type ChangeEvent, type FormEvent } from "react";
import PlaceSearchInput from "../../../shared/map/PlaceSearchInput";
import { TASK_TYPES, type CreateTaskPayload, type TaskLocation, type TaskType } from "../types";

interface CreateTaskFormProps {
  pickup: TaskLocation | null;
  drop: TaskLocation | null;
  onPickupChange: (location: TaskLocation | null) => void;
  onDropChange: (location: TaskLocation | null) => void;
  onSubmit: (data: CreateTaskPayload) => void;
  isSubmitting?: boolean;
}

interface FormState {
  type: TaskType;
  title: string;
  description: string;
  reward: string;
}

type FormErrors = Partial<Record<"title" | "reward" | "pickup" | "drop", string>>;

const inputBase =
  "w-full rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2";
const inputOk = "border-slate-200 focus:border-violet-500 focus:ring-violet-200";
const inputErr = "border-red-400 focus:border-red-500 focus:ring-red-200";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-red-500">{message}</p>;
}

interface LocationFieldProps {
  id: string;
  label: string;
  value: TaskLocation | null;
  error?: string;
  onChange: (location: TaskLocation | null) => void;
}

function LocationField({ id, label, value, error, onChange }: LocationFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label} <span className="text-red-500">*</span>
      </label>
      <PlaceSearchInput
        id={id}
        value={value}
        onChange={onChange}
        placeholder="Search for a place or address"
        className={`${inputBase} px-4 py-3 ${error ? inputErr : inputOk}`}
      />
      {value && (
        <p className="mt-1 text-xs text-slate-400">
          {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      )}
      <FieldError message={value ? undefined : error} />
    </div>
  );
}

function CreateTaskForm({
  pickup,
  drop,
  onPickupChange,
  onDropChange,
  onSubmit,
  isSubmitting = false,
}: CreateTaskFormProps) {
  const [form, setForm] = useState<FormState>({
    type: TASK_TYPES[0],
    title: "",
    description: "",
    reward: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const update =
    (key: "title" | "description" | "reward") =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
      if (key !== "description" && errors[key]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }
    };

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.reward || Number(form.reward) <= 0) errs.reward = "Enter a valid reward";
    if (!pickup) errs.pickup = "Select a pickup location";
    if (!drop) errs.drop = "Select a drop location";
    return errs;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0 || !pickup || !drop) return;

    onSubmit({
      type: form.type,
      title: form.title.trim(),
      description: form.description.trim(),
      reward: Number(form.reward),
      pickup,
      drop,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="order-2 flex flex-col gap-4 lg:order-1">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create a Task</h1>
        <p className="text-sm text-slate-500">Describe your task and set the details</p>
      </div>

      {/* Task type */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">Task Type</label>
        <div className="grid grid-cols-3 gap-2">
          {TASK_TYPES.map((t) => {
            const active = form.type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: t }))}
                className={
                  active
                    ? "rounded-full bg-violet-600 px-3 py-2 text-sm font-medium text-white shadow-md shadow-violet-300/50"
                    : "rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-violet-300"
                }
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Buy groceries & deliver"
          value={form.title}
          onChange={update("title")}
          className={`${inputBase} px-4 py-3 ${errors.title ? inputErr : inputOk}`}
        />
        <FieldError message={errors.title} />
      </div>

      {/* Description */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">Description</label>
        <textarea
          rows={3}
          placeholder="Add more details..."
          value={form.description}
          onChange={update("description")}
          className={`${inputBase} resize-none px-4 py-3 ${inputOk}`}
        />
      </div>

      {/* Pickup */}
      <LocationField
        id="pickup"
        label="Pickup Location"
        value={pickup}
        error={errors.pickup}
        onChange={onPickupChange}
      />

      {/* Drop */}
      <LocationField
        id="drop"
        label="Drop Location"
        value={drop}
        error={errors.drop}
        onChange={onDropChange}
      />

      {/* Reward */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-800">
          Reward (INR) <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
            ₹
          </span>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            placeholder="200"
            value={form.reward}
            onChange={update("reward")}
            className={`${inputBase} py-3 pl-9 pr-4 ${errors.reward ? inputErr : inputOk}`}
          />
        </div>
        <FieldError message={errors.reward} />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 w-full rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-300/60 transition hover:bg-violet-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating..." : "Create Task"}
      </button>
    </form>
  );
}

export default CreateTaskForm;