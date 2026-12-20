
function CreateTaskForm() {
    return (
        <form className="order-2 flex flex-col gap-4 lg:order-1">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Create a Task</h1>
            <p className="text-sm text-slate-500">Describe your task and set the details</p>
          </div>

          {/* Task type */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">Task Type</label>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" className="rounded-full bg-violet-600 px-3 py-2 text-sm font-medium text-white shadow-md shadow-violet-300/50">
                Shopping
              </button>
              <button type="button" className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-violet-300">
                Delivery
              </button>
              <button type="button" className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-violet-300">
                Assistance
              </button>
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
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">Description</label>
            <textarea
              rows={3}
              placeholder="Add more details..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>

          {/* Pickup */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">Pickup Location</label>
            <button type="button" className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-left hover:border-violet-300">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-600">📍</span>
              <span className="flex-1 truncate text-sm text-slate-800">Home – 123 Main St, Latur</span>
              <span className="text-violet-600">›</span>
            </button>
          </div>

          {/* Drop */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">Drop Location</label>
            <button type="button" className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-left hover:border-violet-300">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-500">📍</span>
              <span className="flex-1 truncate text-sm text-slate-800">City Market, Latur</span>
              <span className="text-violet-600">›</span>
            </button>
          </div>

          {/* Reward */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Reward (INR) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">₹</span>
              <input
                type="number"
                placeholder="200"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="mt-2 w-full rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-300/60 transition hover:bg-violet-700 active:scale-[0.99]"
          >
            Create Task
          </button>
        </form>
    );
}
export default CreateTaskForm;