import { useParams, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Dumbbell, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { fetchGroup, leaveGroup } from "../api/groups";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function GroupDetail() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: group, isLoading } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => fetchGroup(groupId!),
    enabled: Boolean(groupId),
  });

  const leaveMutation = useMutation({
    mutationFn: () => leaveGroup(groupId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Left group");
      navigate("/groups");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to leave group")),
  });

  if (isLoading) return <p className="text-sm text-ink-500">Loading group...</p>;
  if (!group) return <p className="text-sm text-ink-500">Group not found.</p>;

  const myMembership = group.members.find((m) => m.user.id === user?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="page-title">{group.name}</h1>
          {group.description && <p className="mt-1 text-sm text-ink-500">{group.description}</p>}
        </div>
        {myMembership?.role !== "OWNER" && (
          <button onClick={() => leaveMutation.mutate()} className="btn-secondary">
            <LogOut size={16} />
            Leave group
          </button>
        )}
      </div>

      <div className="card flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase text-ink-400">Invite code</p>
          <p className="font-mono text-lg font-semibold tracking-widest text-ink-900">{group.inviteCode}</p>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(group.inviteCode);
            toast.success("Invite code copied");
          }}
          className="btn-secondary"
        >
          <Copy size={16} />
          Copy code
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="section-title mb-3">Members</h2>
          <ul className="space-y-2">
            {group.members.map((m) => (
              <li key={m.id} className="flex items-center justify-between text-sm">
                <span className="text-ink-800">{m.user.name}</span>
                <span className="text-xs text-ink-400">{m.role}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Shared plans</h2>
            <Link to="/plans/new" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              New plan
            </Link>
          </div>
          {group.plans?.length ? (
            <ul className="space-y-2">
              {group.plans.map((plan) => (
                <li key={plan.id}>
                  <Link to={`/plans/${plan.id}`} className="flex items-center gap-2 text-sm text-ink-800 hover:text-brand-600">
                    <Dumbbell size={14} />
                    {plan.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-500">No plans shared with this group yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
