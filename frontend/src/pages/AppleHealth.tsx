import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { HeartPulse, Link2, Unlink } from "lucide-react";
import toast from "react-hot-toast";
import { connectAppleHealth, disconnectAppleHealth, fetchHealthSyncs, syncAppleHealth } from "../api/health";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function AppleHealth() {
  const { user, setUser } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    caloriesBurned: "",
    activeMinutes: "",
    steps: "",
  });

  const { data: syncs } = useQuery({ queryKey: ["healthSyncs"], queryFn: () => fetchHealthSyncs() });

  const connectMutation = useMutation({
    mutationFn: () => (user?.appleHealthConnected ? disconnectAppleHealth() : connectAppleHealth()),
    onSuccess: (connected) => {
      if (user) setUser({ ...user, appleHealthConnected: connected });
      toast.success(connected ? "Apple Health connected" : "Apple Health disconnected");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to update Apple Health connection")),
  });

  const syncMutation = useMutation({
    mutationFn: () =>
      syncAppleHealth({
        date: form.date,
        caloriesBurned: form.caloriesBurned ? Number(form.caloriesBurned) : undefined,
        activeMinutes: form.activeMinutes ? Number(form.activeMinutes) : undefined,
        steps: form.steps ? Number(form.steps) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["healthSyncs"] });
      queryClient.invalidateQueries({ queryKey: ["calories"] });
      toast.success("Health data synced");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to sync health data")),
  });

  function handleSync(e: FormEvent) {
    e.preventDefault();
    if (!user?.appleHealthConnected) {
      toast.error("Connect Apple Health first");
      return;
    }
    syncMutation.mutate();
  }

  const chartData = [...(syncs ?? [])]
    .reverse()
    .map((s) => ({ date: format(parseISO(s.date), "MMM d"), calories: s.caloriesBurned ?? 0 }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title flex items-center gap-2">
          <HeartPulse className="text-brand-600" size={22} />
          Apple Health
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Sync calories burned, active minutes, and steps from Apple Health to see them alongside your gym activity.
        </p>
      </div>

      <div className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-semibold text-ink-900">
            {user?.appleHealthConnected ? "Connected to Apple Health" : "Not connected"}
          </p>
          <p className="mt-1 max-w-lg text-sm text-ink-500">
            Apple only allows native iOS apps to read HealthKit data directly, so browsers can't pull it
            automatically. Connect below, then sync daily totals from the Health app or a Shortcuts automation
            using the form underneath — PeakForm will fold it into your calorie tracker and dashboard.
          </p>
        </div>
        <button
          onClick={() => connectMutation.mutate()}
          disabled={connectMutation.isPending}
          className={user?.appleHealthConnected ? "btn-secondary shrink-0" : "btn-primary shrink-0"}
        >
          {user?.appleHealthConnected ? <Unlink size={16} /> : <Link2 size={16} />}
          {user?.appleHealthConnected ? "Disconnect" : "Connect Apple Health"}
        </button>
      </div>

      <form onSubmit={handleSync} className="card grid gap-3 sm:grid-cols-5">
        <input
          type="date"
          className="input sm:col-span-1"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
        />
        <input
          type="number"
          className="input sm:col-span-1"
          placeholder="Calories burned"
          value={form.caloriesBurned}
          onChange={(e) => setForm((f) => ({ ...f, caloriesBurned: e.target.value }))}
        />
        <input
          type="number"
          className="input sm:col-span-1"
          placeholder="Active minutes"
          value={form.activeMinutes}
          onChange={(e) => setForm((f) => ({ ...f, activeMinutes: e.target.value }))}
        />
        <input
          type="number"
          className="input sm:col-span-1"
          placeholder="Steps"
          value={form.steps}
          onChange={(e) => setForm((f) => ({ ...f, steps: e.target.value }))}
        />
        <button type="submit" disabled={syncMutation.isPending} className="btn-primary sm:col-span-1">
          Sync data
        </button>
      </form>

      <div className="card">
        <h2 className="section-title mb-3">Calories burned (last syncs)</h2>
        {chartData.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="calories" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-ink-500">No synced data yet.</p>
        )}
      </div>
    </div>
  );
}
