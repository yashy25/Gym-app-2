import { useEffect, useState } from "react";
import * as healthApi from "../api/health";
import { HealthSyncEntry } from "../types";

export function Integrations() {
  const [keys, setKeys] = useState<healthApi.ApiKeySummary[]>([]);
  const [summary, setSummary] = useState<{ totalActiveCalories: number; totalWorkouts: number; totalMinutes: number; entries: HealthSyncEntry[] } | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [k, s] = await Promise.all([healthApi.listApiKeys(), healthApi.getHealthSummary()]);
    setKeys(k);
    setSummary(s);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateKey = async () => {
    const result = await healthApi.createApiKey("Apple Health Sync");
    setNewKey(result.key);
    await load();
  };

  const handleRevoke = async (id: string) => {
    if (!confirm("Revoke this API key? Any automation using it will stop working.")) return;
    await healthApi.revokeApiKey(id);
    if (newKey) setNewKey(null);
    await load();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="page-title">Integrations</h1>
        <p className="text-slate-500">Connect Apple Health to pull in calories burned from your workouts.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">Active calories (7 days)</p>
          <p className="mt-1 text-2xl font-bold text-orange-600">{summary?.totalActiveCalories ?? "–"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">Synced workouts</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">{summary?.totalWorkouts ?? "–"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm font-medium text-slate-500">Active minutes</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">{summary?.totalMinutes ?? "–"}</p>
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <h2 className="text-lg font-semibold">🍎 Apple Health</h2>
        <p className="text-sm text-slate-500">
          Apple Health data lives on your iPhone and can't be reached directly from a web server — Apple requires it to
          go through a native app or an iOS Shortcut. Generate a personal sync key below, then set up a free{" "}
          <strong>Shortcuts</strong> automation that runs after a workout: it reads your Active Energy from Health and
          sends it to PeakForm.
        </p>
        <ol className="list-inside list-decimal space-y-1 text-sm text-slate-500">
          <li>Generate a sync key below (keep it secret — treat it like a password).</li>
          <li>
            In the Shortcuts app, create an automation triggered by a new Health workout, add a "Get Health Sample"
            action for Active Energy, then a "Get Contents of URL" action.
          </li>
          <li>
            POST to <code className="rounded bg-slate-100 px-1">{`${import.meta.env.VITE_API_URL ?? "http://localhost:4000/api"}/health/sync`}</code>{" "}
            with header <code className="rounded bg-slate-100 px-1">X-API-Key</code> set to your sync key and a JSON
            body: <code className="rounded bg-slate-100 px-1">{`{"entries":[{"date":"2026-08-07","activeCalories":420,"workoutType":"Strength Training","durationMinutes":52}]}`}</code>
          </li>
        </ol>

        {newKey && (
          <div className="rounded-lg border border-brand-200 bg-brand-50 p-4">
            <p className="mb-1 text-sm font-semibold text-brand-800">Your new sync key (shown once — copy it now):</p>
            <code className="block break-all rounded bg-white px-3 py-2 text-sm text-slate-800">{newKey}</code>
          </div>
        )}

        <button className="btn-primary" onClick={handleCreateKey}>
          Generate sync key
        </button>

        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : keys.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {keys.map((k) => (
              <li key={k.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{k.label}</p>
                  <p className="text-xs text-slate-400">
                    Created {new Date(k.createdAt).toLocaleDateString()}
                    {k.lastUsedAt ? ` · last used ${new Date(k.lastUsedAt).toLocaleDateString()}` : " · never used"}
                  </p>
                </div>
                <button className="text-slate-400 hover:text-red-600" onClick={() => handleRevoke(k.id)}>
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Recent synced workouts</h2>
        {summary?.entries.length ? (
          <ul className="divide-y divide-slate-100">
            {summary.entries.slice(0, 10).map((e) => (
              <li key={e.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{e.workoutType ?? "Workout"}</p>
                  <p className="text-xs text-slate-400">{new Date(e.date).toLocaleDateString()}</p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  {e.activeCalories ? `${e.activeCalories} kcal` : ""} {e.durationMinutes ? `· ${e.durationMinutes} min` : ""}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">No synced data yet.</p>
        )}
      </div>
    </div>
  );
}
