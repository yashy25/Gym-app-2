import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as groupsApi from "../api/groups";
import { Group } from "../types";

export function Groups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const load = () => groupsApi.listGroups().then(setGroups).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    await groupsApi.createGroup(name, description || undefined);
    setName("");
    setDescription("");
    setShowCreate(false);
    await load();
  };

  const handleJoin = async () => {
    if (!inviteCode.trim()) return;
    setError(null);
    try {
      await groupsApi.joinGroup(inviteCode);
      setInviteCode("");
      setShowJoin(false);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Could not join group");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Gym Crew</h1>
          <p className="text-slate-500">Train, plan, and check in together.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setShowJoin((v) => !v)}>
            Join with code
          </button>
          <button className="btn-primary" onClick={() => setShowCreate((v) => !v)}>
            + New crew
          </button>
        </div>
      </div>

      {showJoin && (
        <div className="card space-y-3 p-6">
          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <label className="label">Invite code</label>
          <div className="flex gap-3">
            <input className="input max-w-xs uppercase" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="ABCD1234" />
            <button className="btn-primary" onClick={handleJoin}>
              Join
            </button>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="card space-y-3 p-6">
          <div>
            <label className="label">Crew name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Morning Lifters" />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={handleCreate}>
            Create crew
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : groups.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">You're not part of a gym crew yet. Create one or join with a code.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <Link key={g.id} to={`/app/groups/${g.id}`} className="card block p-5 hover:border-brand-300">
              <h3 className="font-semibold text-slate-900">{g.name}</h3>
              {g.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{g.description}</p>}
              <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                <span>{g.members.length} members</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono">{g.inviteCode}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
