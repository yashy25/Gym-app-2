import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GroupApi } from "../api/endpoints";
import type { WorkoutGroup, GroupInvite } from "../types";
import { Avatar } from "../components/AppLayout";
import { Spinner } from "../components/LoadingScreen";
import { ApiRequestError } from "../api/client";

export default function Groups() {
  const [groups, setGroups] = useState<WorkoutGroup[]>([]);
  const [invites, setInvites] = useState<GroupInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  async function refresh() {
    const [groupsRes, invitesRes] = await Promise.all([GroupApi.list(), GroupApi.pendingInvites()]);
    setGroups(groupsRes.groups);
    setInvites(invitesRes.invites);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function respond(inviteId: string, accept: boolean) {
    await GroupApi.respondInvite(inviteId, accept);
    refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Gym Buddies</h1>
          <p className="mt-1 text-slate-500">Create a group to plan and share workouts together.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          + New group
        </button>
      </div>

      {invites.length > 0 && (
        <div className="card border border-brand-100 bg-brand-50/50">
          <h2 className="mb-3 text-sm font-semibold text-ink-900">Pending invites</h2>
          <ul className="space-y-2">
            {invites.map((invite) => (
              <li key={invite.id} className="flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
                <span className="text-sm text-slate-700">
                  <strong>{invite.group?.name}</strong> invited you to join
                </span>
                <div className="flex gap-2">
                  <button onClick={() => respond(invite.id, true)} className="btn-primary py-1.5 text-xs">
                    Accept
                  </button>
                  <button onClick={() => respond(invite.id, false)} className="btn-secondary py-1.5 text-xs">
                    Decline
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Spinner />
        </div>
      ) : groups.length === 0 ? (
        <div className="card py-12 text-center">
          <p className="text-slate-500">You're not in any groups yet.</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary mt-4">
            Create your first group
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.id} to={`/app/groups/${group.id}`} className="card transition-shadow hover:shadow-lg">
              <h3 className="font-semibold text-ink-900">{group.name}</h3>
              {group.description && <p className="mt-1 text-sm text-slate-500">{group.description}</p>}
              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {group.members.slice(0, 5).map((m) => (
                    <Avatar key={m.id} name={m.user.name} src={m.user.avatarUrl} size={28} />
                  ))}
                </div>
                <span className="text-xs text-slate-400">{group._count?.workoutPlans ?? 0} plans</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateGroupModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function CreateGroupModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await GroupApi.create(name, description || undefined);
      onCreated();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create group");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md card" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-ink-900">Create a group</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="label">Group name</label>
            <input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Morning Crew" />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <textarea
              className="input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this group about?"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading && <Spinner />} Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
