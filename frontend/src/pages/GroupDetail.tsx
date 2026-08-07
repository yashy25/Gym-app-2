import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { GroupApi } from "../api/endpoints";
import type { WorkoutGroup } from "../types";
import { Avatar } from "../components/AppLayout";
import { Spinner } from "../components/LoadingScreen";
import { ApiRequestError } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function GroupDetail() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState<WorkoutGroup | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMsg, setInviteMsg] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);

  async function refresh() {
    if (!groupId) return;
    const { group } = await GroupApi.get(groupId);
    setGroup(group);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  if (!group) {
    return (
      <div className="flex justify-center py-12 text-slate-400">
        <Spinner />
      </div>
    );
  }

  const myRole = group.members.find((m) => m.userId === user?.id)?.role;
  const canInvite = myRole === "OWNER" || myRole === "ADMIN";

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    setInviteMsg(null);
    setInviteError(null);
    try {
      await GroupApi.invite(group!.id, inviteEmail);
      setInviteMsg(`Invite sent to ${inviteEmail}`);
      setInviteEmail("");
    } catch (err) {
      setInviteError(err instanceof ApiRequestError ? err.message : "Failed to send invite");
    }
  }

  async function removeMember(userId: string) {
    await GroupApi.removeMember(group!.id, userId);
    refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <Link to="/app/groups" className="text-sm text-slate-500 hover:text-slate-700">
          ← All groups
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-ink-900">{group.name}</h1>
        {group.description && <p className="mt-1 text-slate-500">{group.description}</p>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink-900">Shared workout plans</h2>
            <Link to="/app/ai-generator" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
              + New plan
            </Link>
          </div>
          {group.workoutPlans && group.workoutPlans.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {group.workoutPlans.map((plan) => (
                <li key={plan.id} className="py-3">
                  <button
                    onClick={() => navigate(`/app/plans/${plan.id}`)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="font-medium text-ink-900">{plan.name}</p>
                      <p className="text-sm text-slate-500">{plan.days.length} days</p>
                    </div>
                    <span className="text-slate-400">→</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">No plans shared with this group yet.</p>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="mb-3 text-lg font-semibold text-ink-900">Members ({group.members.length})</h2>
            <ul className="space-y-3">
              {group.members.map((m) => (
                <li key={m.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar name={m.user.name} src={m.user.avatarUrl} size={32} />
                    <div>
                      <p className="text-sm font-medium text-ink-900">{m.user.name}</p>
                      <p className="text-xs text-slate-400">{m.role.toLowerCase()}</p>
                    </div>
                  </div>
                  {(canInvite || m.userId === user?.id) && m.role !== "OWNER" && (
                    <button
                      onClick={() => removeMember(m.userId)}
                      className="text-xs text-slate-400 hover:text-red-600"
                    >
                      {m.userId === user?.id ? "Leave" : "Remove"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {canInvite && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-ink-900">Invite a friend</h2>
              <form onSubmit={handleInvite} className="space-y-3">
                <input
                  type="email"
                  required
                  className="input"
                  placeholder="friend@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                {inviteMsg && <p className="text-sm text-brand-700">{inviteMsg}</p>}
                {inviteError && <p className="text-sm text-red-600">{inviteError}</p>}
                <button type="submit" className="btn-primary w-full">
                  Send invite
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
