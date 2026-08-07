import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO } from "date-fns";
import { CheckCircle2, ChevronLeft, ChevronRight, Dumbbell } from "lucide-react";
import toast from "react-hot-toast";
import { addCheckIn, fetchCheckIns, fetchWorkoutLogs } from "../api/logs";
import { apiErrorMessage } from "../api/client";

export default function GymLog() {
  const queryClient = useQueryClient();
  const [cursor, setCursor] = useState(new Date());

  const { data: checkIns } = useQuery({ queryKey: ["checkins"], queryFn: fetchCheckIns });
  const { data: logs } = useQuery({ queryKey: ["workoutLogs"], queryFn: fetchWorkoutLogs });

  const checkInDates = useMemo(
    () => new Set((checkIns ?? []).map((c) => format(parseISO(c.date), "yyyy-MM-dd"))),
    [checkIns]
  );

  const checkInMutation = useMutation({
    mutationFn: (date: string) => addCheckIn(date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["checkins"] });
      toast.success("Checked in!");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to check in")),
  });

  const todayKey = format(new Date(), "yyyy-MM-dd");
  const checkedInToday = checkInDates.has(todayKey);

  const monthDays = eachDayOfInterval({ start: startOfMonth(cursor), end: endOfMonth(cursor) });
  const leadingBlanks = (startOfMonth(cursor).getDay() + 6) % 7; // Monday-first grid

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Gym Log</h1>
          <p className="mt-1 text-sm text-ink-500">Track the days you show up.</p>
        </div>
        <button
          onClick={() => checkInMutation.mutate(new Date().toISOString())}
          disabled={checkedInToday || checkInMutation.isPending}
          className="btn-primary"
        >
          <CheckCircle2 size={16} />
          {checkedInToday ? "Checked in today" : "Check in today"}
        </button>
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))} className="text-ink-500 hover:text-ink-900">
            <ChevronLeft size={18} />
          </button>
          <h2 className="section-title">{format(cursor, "MMMM yyyy")}</h2>
          <button onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))} className="text-ink-500 hover:text-ink-900">
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-ink-400">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} />
          ))}
          {monthDays.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const checked = checkInDates.has(key);
            return (
              <div
                key={key}
                className={`flex aspect-square items-center justify-center rounded-lg text-sm ${
                  checked
                    ? "bg-brand-600 font-semibold text-white"
                    : isToday(day)
                    ? "border border-brand-400 text-ink-700"
                    : isSameMonth(day, cursor)
                    ? "text-ink-600"
                    : "text-ink-300"
                }`}
              >
                {format(day, "d")}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title mb-3">Recent workouts</h2>
        {logs && logs.length > 0 ? (
          <ul className="divide-y divide-ink-100">
            {logs.slice(0, 10).map((log) => (
              <li key={log.id} className="flex items-start gap-3 py-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Dumbbell size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-ink-900">
                      {log.plan?.name ?? "Freestyle workout"}
                    </p>
                    <span className="shrink-0 text-xs text-ink-400">{format(parseISO(log.date), "MMM d, yyyy")}</span>
                  </div>
                  {log.notes && <p className="text-sm text-ink-500">{log.notes}</p>}
                  {log.exercises.length > 0 && (
                    <p className="mt-1 text-xs text-ink-400">
                      {log.exercises.map((e) => e.name).join(", ")}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-500">No workouts logged yet. Log one from a plan, or check in above.</p>
        )}
      </div>
    </div>
  );
}
