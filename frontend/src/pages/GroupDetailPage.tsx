import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { Group, WorkoutPlan } from "../types";

interface GroupDetail extends Group {
  workoutPlans: WorkoutPlan[];
}

export default function GroupDetailPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .get(`/groups/${groupId}`)
      .then((res) => setGroup(res.data.group))
      .finally(() => setLoading(false));
  }, [groupId]);

  async function handleLeave() {
    if (!confirm("Leave this group?")) return;
    await api.delete(`/groups/${groupId}/leave`);
    navigate("/groups");
  }

  function copyInvite() {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (loading) return <p className="text-neutral-500">Loading group…</p>;
  if (!group) return <p className="text-neutral-500">Group not found.</p>;

  return (
    <div className="space-y-6">
      <Link to="/groups" className="text-sm font-medium text-brand-700 hover:text-brand-800">
        ← Back to groups
      </Link>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">{group.name}</h1>
          <p className="text-neutral-500">{group.members.length} members</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={copyInvite} className="btn-secondary">
            {copied ? "Copied!" : `Invite code: ${group.inviteCode}`}
          </button>
          <button onClick={handleLeave} className="btn-danger">
            Leave group
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1">
          <h2 className="mb-3 font-semibold text-neutral-900">Members</h2>
          <ul className="space-y-3">
            {group.members.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {m.user.avatarUrl ? (
                    <img src={m.user.avatarUrl} className="h-full w-full rounded-full object-cover" alt="" />
                  ) : (
                    m.user.name[0]?.toUpperCase()
                  )}
                </span>
                <div>
                  <p className="text-sm font-medium text-neutral-900">{m.user.name}</p>
                  <p className="text-xs uppercase text-neutral-400">{m.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-neutral-900">Group plans</h2>
            <Link to="/plans/new" className="text-sm font-medium text-brand-700 hover:text-brand-800">
              + New shared plan
            </Link>
          </div>
          {group.workoutPlans.length === 0 ? (
            <div className="card p-8 text-center text-sm text-neutral-500">
              No shared plans yet. Create one and select this group to share it here.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {group.workoutPlans.map((plan) => (
                <Link key={plan.id} to={`/plans/${plan.id}`} className="card p-4 hover:shadow-md">
                  <p className="font-medium text-neutral-900">{plan.name}</p>
                  <p className="text-xs text-neutral-500">{plan.days.length} days/week</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
