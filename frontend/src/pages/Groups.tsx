import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import toast from "react-hot-toast";
import { createGroup, fetchGroups, joinGroup } from "../api/groups";
import { apiErrorMessage } from "../api/client";
import { EmptyState } from "./Dashboard";

export default function Groups() {
  const queryClient = useQueryClient();
  const { data: groups, isLoading } = useQuery({ queryKey: ["groups"], queryFn: fetchGroups });

  const [groupName, setGroupName] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const createMutation = useMutation({
    mutationFn: () => createGroup(groupName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      setGroupName("");
      toast.success("Group created");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to create group")),
  });

  const joinMutation = useMutation({
    mutationFn: () => joinGroup(inviteCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      setInviteCode("");
      toast.success("Joined group");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Unable to join group")),
  });

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (groupName.trim()) createMutation.mutate();
  }

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    if (inviteCode.trim()) joinMutation.mutate();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Gym Buddies</h1>
        <p className="mt-1 text-sm text-ink-500">Create or join a group to share workout plans with your crew.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <form onSubmit={handleCreate} className="card space-y-3">
          <h2 className="section-title">Start a new group</h2>
          <input
            className="input"
            placeholder="e.g. Downtown Gym Crew"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
          <button type="submit" disabled={createMutation.isPending} className="btn-primary w-full">
            <Plus size={16} />
            Create group
          </button>
        </form>

        <form onSubmit={handleJoin} className="card space-y-3">
          <h2 className="section-title">Join with an invite code</h2>
          <input
            className="input uppercase"
            placeholder="e.g. A1B2C3D4"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
          />
          <button type="submit" disabled={joinMutation.isPending} className="btn-secondary w-full">
            Join group
          </button>
        </form>
      </div>

      {isLoading ? (
        <p className="text-sm text-ink-500">Loading groups...</p>
      ) : groups && groups.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.id} to={`/groups/${group.id}`} className="card hover:shadow-md">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-brand-600" />
                <h3 className="font-semibold text-ink-900">{group.name}</h3>
              </div>
              {group.description && <p className="mt-1.5 text-sm text-ink-500">{group.description}</p>}
              <div className="mt-4 flex items-center justify-between text-xs text-ink-400">
                <span>{group.members.length} member{group.members.length === 1 ? "" : "s"}</span>
                <span>{group._count?.plans ?? 0} plan{(group._count?.plans ?? 0) === 1 ? "" : "s"}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="No groups yet" description="Create a group to start training with friends." />
      )}
    </div>
  );
}
