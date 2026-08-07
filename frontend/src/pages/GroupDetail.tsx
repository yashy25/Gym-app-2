import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as groupsApi from "../api/groups";
import { Group, CheckIn } from "../types";

export function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [checkIns, setCheckIns] = useState<(CheckIn & { user: { id: string; name: string; avatarUrl?: string | null } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([groupsApi.getGroup(id), groupsApi.listGroupCheckIns(id)])
      .then(([g, c]) => {
        setGroup(g);
        setCheckIns(c);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleLeave = async () => {
    if (!id || !confirm("Leave this gym crew?")) return;
    await groupsApi.leaveGroup(id);
    navigate("/app/groups");
  };

  const handleCopyInvite = () => {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) return <p className="text-slate-500">Loading…</p>;
  if (!group) return <p className="text-slate-500">Crew not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">{group.name}</h1>
          {group.description && <p className="mt-1 text-slate-500">{group.description}</p>}
        </div>
        <button className="btn-secondary" onClick={handleLeave}>
          Leave crew
        </button>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-medium text-slate-500">Invite code</p>
          <p className="font-mono text-lg font-bold tracking-wide text-slate-900">{group.inviteCode}</p>
        </div>
        <button className="btn-secondary" onClick={handleCopyInvite}>
          {copied ? "Copied!" : "Copy code"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 text-lg font-semibold">Members ({group.members.length})</h2>
          <ul className="space-y-3">
            {group.members.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                  {m.user.name[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{m.user.name}</p>
                  <p className="text-xs text-slate-400">{m.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-lg font-semibold">Recent check-ins</h2>
          {checkIns.length === 0 ? (
            <p className="text-sm text-slate-400">No one has checked in with this crew yet.</p>
          ) : (
            <ul className="space-y-3">
              {checkIns.map((c) => (
                <li key={c.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{c.user.name}</span>
                  <span className="text-slate-400">{new Date(c.date).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
