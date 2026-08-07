import { FormEvent, useEffect, useState } from "react";
import { api, apiErrorMessage } from "../api/client";
import { HealthActivity } from "../types";

export default function AppleHealthPage() {
  const [activities, setActivities] = useState<HealthActivity[]>([]);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [activityType, setActivityType] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState<number | "">("");
  const [durationMinutes, setDurationMinutes] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function load() {
    api
      .get("/health")
      .then((res) => {
        setActivities(res.data.activities);
        setWebhookUrl(res.data.webhookUrl);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!activityType.trim() || caloriesBurned === "") return;
    setSaving(true);
    setError(null);
    try {
      await api.post("/health/manual", {
        activityType,
        caloriesBurned,
        durationMinutes: durationMinutes === "" ? undefined : durationMinutes,
      });
      setActivityType("");
      setCaloriesBurned("");
      setDurationMinutes("");
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not add activity"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/health/${id}`);
    load();
  }

  function copyWebhook() {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Apple Health</h1>
        <p className="text-neutral-500">Bring in calories burned from your Apple Watch and iPhone workouts.</p>
      </div>

      <div className="card space-y-4 p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
            <AppleIcon />
          </span>
          <div>
            <h2 className="font-semibold text-neutral-900">Connect via the "Health Auto Export" app</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Apple only allows HealthKit access from native iOS apps, not web browsers. The easiest way to
              sync automatically is with the free{" "}
              <a
                href="https://apps.apple.com/app/health-auto-export/id1115567069"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-700 hover:underline"
              >
                Health Auto Export
              </a>{" "}
              app on your iPhone: point it at your personal webhook URL below and it will push your workouts
              (and calories burned) here automatically. Or log activities manually anytime.
            </p>
          </div>
        </div>
        <div>
          <label className="label">Your personal sync webhook</label>
          <div className="flex gap-2">
            <input readOnly className="input flex-1 bg-neutral-50" value={webhookUrl} />
            <button onClick={copyWebhook} className="btn-secondary whitespace-nowrap">
              {copied ? "Copied!" : "Copy URL"}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-neutral-400">
            Keep this URL private — anyone with it can log activity to your account.
          </p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="card space-y-4 p-6">
        <h2 className="font-semibold text-neutral-900">Log an activity manually</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Activity</label>
            <input
              className="input"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              placeholder="Running, Cycling, Strength…"
            />
          </div>
          <div>
            <label className="label">Calories burned</label>
            <input
              type="number"
              className="input"
              value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="320"
            />
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input
              type="number"
              className="input"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="30"
            />
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Adding…" : "Add activity"}
        </button>
      </form>

      <div>
        <h2 className="mb-3 font-semibold text-neutral-900">Recent activity</h2>
        {loading ? (
          <p className="text-neutral-500">Loading…</p>
        ) : activities.length === 0 ? (
          <div className="card p-8 text-center text-sm text-neutral-500">No activity synced yet.</div>
        ) : (
          <div className="card divide-y divide-neutral-100">
            {activities.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-neutral-900">{a.activityType}</p>
                  <p className="text-xs text-neutral-500">
                    {new Date(a.date).toLocaleString()} ·{" "}
                    <span className={a.source === "APPLE_HEALTH" ? "text-neutral-900 font-medium" : ""}>
                      {a.source === "APPLE_HEALTH" ? "Synced from Apple Health" : "Manual entry"}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-neutral-900">{a.caloriesBurned} kcal</span>
                  <button onClick={() => handleDelete(a.id)} className="text-sm text-neutral-400 hover:text-red-600">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AppleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.462 2.096-1.386 2.87-1.11.918-2.24 1.45-3.41 1.36-.116-1.13.44-2.31 1.35-3.11.9-.79 2.44-1.36 3.446-1.12zM20.4 17.2c-.55 1.27-.81 1.84-1.51 2.96-1 1.58-2.4 3.55-4.14 3.57-1.55.02-1.95-1.01-4.05-1-2.1.01-2.54 1.02-4.09 1-1.74-.02-3.06-1.79-4.06-3.37C-.35 15.72-.65 10.6 1.83 7.94c1.15-1.28 2.9-2.06 4.56-2.06 1.71 0 2.79 1.02 4.2 1.02 1.37 0 2.21-1.03 4.2-1.03 1.28 0 2.63.6 3.66 1.63.09.09.19.19.28.29-1.65.9-2.77 2.6-2.65 4.44.14 2.09 1.44 3.68 3.32 4.97z" />
    </svg>
  );
}
