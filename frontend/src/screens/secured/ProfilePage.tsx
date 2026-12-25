import { useCallback, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { userService, type UserProfile } from "../../features/users/userService";
import { useApiQuery } from "../../shared/api/useApiQuery";

const FIELDS = [
  { key: "name", label: "Name", type: "text" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Phone", type: "tel" },
] as const;

const LINKS = [
  { label: "My Profile", to: "/profile" },
  { label: "My Tasks", to: "/my-tasks?role=created" },
  { label: "My Applications", to: "/my-tasks?role=accepted" },
];

function ProfileInfo({ profile, onSaved }: { profile: UserProfile; onSaved: () => void }) {
  const [form, setForm] = useState<Record<"name" | "email" | "phone", string> | null>(null);
  const [error, setError] = useState("");
  const [isSaving, setSaving] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      await userService.updateMe(form);
      setForm(null);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Profile Information</h1>
        {!form && (
          <button
            type="button"
            onClick={() => setForm({ name: profile.name, email: profile.email, phone: profile.phone })}
            className="text-sm font-semibold text-violet-700"
          >
            Edit
          </button>
        )}
      </div>

      {FIELDS.map(({ key, label, type }) => (
        <label key={key} className="mb-3 block text-sm">
          <span className="text-slate-500">{label}</span>
          {form ? (
            <input
              type={type}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900"
            />
          ) : (
            <span className="block font-medium text-slate-900">{profile[key]}</span>
          )}
        </label>
      ))}

      {error && <p className="mb-2 text-sm text-red-500">{error}</p>}
      {form && (
        <div className="flex gap-2 text-sm font-semibold">
          <button type="submit" disabled={isSaving} className="rounded-xl bg-violet-600 px-4 py-2 text-white disabled:opacity-60">
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={() => { setForm(null); setError(""); }} className="px-4 py-2 text-slate-600">
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}

export default function ProfilePage() {
  const fetchProfile = useCallback((signal: AbortSignal) => userService.getMe(signal), []);
  const { data: profile, error, reload } = useApiQuery(fetchProfile);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-8 pt-4 sm:px-6">
      {error && (
        <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          Could not load your profile: {error.message}{" "}
          <button type="button" onClick={reload} className="font-semibold underline">Try again</button>
        </p>
      )}
      {!profile && !error && <p className="text-sm text-slate-500">Loading profile...</p>}

      {profile && (
        <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 md:grid-cols-[220px_1fr] lg:p-6">
          <aside className="flex flex-col items-center gap-1">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-xl font-bold text-violet-700">
              {profile.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
            </span>
            <p className="font-bold text-slate-900">{profile.name}</p>
            <p className="text-xs text-slate-500">{profile.email}</p>
            <nav className="mt-3 flex w-full flex-col text-sm font-medium">
              {LINKS.map(({ label, to }) => (
                <Link key={label} to={to} className={`rounded-lg px-3 py-2 ${to === "/profile" ? "bg-violet-100 text-violet-700" : "text-slate-700 hover:bg-violet-50"}`}>
                  {label}
                </Link>
              ))}
              {["Reviews", "Settings", "Logout"].map((label) => (
                <span key={label} className="px-3 py-2 text-slate-400" title="Coming soon">
                  {label} <span className="text-xs">(soon)</span>
                </span>
              ))}
            </nav>
          </aside>

          <div className="flex flex-col gap-4">
            <ProfileInfo profile={profile} onSaved={reload} />
            <div>
              <h2 className="mb-2 font-bold text-slate-900">My Stats</h2>
              <dl className="grid grid-cols-3 gap-3 text-center">
                {[
                  ["Tasks Completed", profile.stats.tasksCompleted],
                  ["Rating", profile.rating],
                  ["Total Earnings", `₹${profile.stats.totalEarnings.toLocaleString("en-IN")}`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-slate-200 bg-white p-3">
                    <dd className="text-xl font-bold text-slate-900">{value}</dd>
                    <dt className="text-xs text-slate-500">{label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
