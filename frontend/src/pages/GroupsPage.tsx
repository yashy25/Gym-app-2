import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, apiErrorMessage } from "../api/client";
import { Group } from "../types";

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [newGroupName, setNewGroupName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    api
      .get("/groups")
      .then((res) => setGroups(res.data.groups))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api.post("/groups", { name: newGroupName });
      setNewGroupName("");
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create group"));
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin(e: FormEvent) {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api.post("/groups/join", { inviteCode });
      setInviteCode("");
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not join group"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Your Gym Crews</h1>
        <p className="text-neutral-500">Create a group to plan and share workouts with your gym buddies.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <form onSubmit={handleCreate} className="card space-y-3 p-5">
          <h2 className="font-semibold text-neutral-900">Start a new group</h2>
          <input
            className="input"
            placeholder="e.g. Morning Lifters"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
          />
          <button type="submit" disabled={busy} className="btn-primary w-full">
            Create group
          </button>
        </form>

        <form onSubmit={handleJoin} className="card space-y-3 p-5">
          <h2 className="font-semibold text-neutral-900">Join with an invite code</h2>
          <input
            className="input uppercase"
            placeholder="e.g. AB12CD34"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
          />
          <button type="submit" disabled={busy} className="btn-secondary w-full">
            Join group
          </button>
        </form>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-neutral-500">Loading groups…</p>
      ) : groups.length === 0 ? (
        <div className="card p-10 text-center text-neutral-500">
          You're not part of any groups yet. Create one or ask a friend for their invite code.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.id} to={`/groups/${group.id}`} className="card p-5 hover:shadow-md">
              <h3 className="font-semibold text-neutral-900">{group.name}</h3>
              <p className="mt-1 text-sm text-neutral-500">
                {group.members.length} member{group.members.length === 1 ? "" : "s"} ·{" "}
                {group._count?.workoutPlans ?? 0} plan{group._count?.workoutPlans === 1 ? "" : "s"}
              </p>
              <div className="mt-3 flex -space-x-2">
                {group.members.slice(0, 5).map((m) => (
                  <span
                    key={m.id}
                    title={m.user.name}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-brand-100 text-xs font-bold text-brand-700"
                  >
                    {m.user.avatarUrl ? (
                      <img src={m.user.avatarUrl} className="h-full w-full rounded-full object-cover" alt="" />
                    ) : (
                      m.user.name[0]?.toUpperCase()
                    )}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
