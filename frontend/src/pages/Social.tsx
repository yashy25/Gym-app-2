import { FormEvent, useEffect, useState } from "react";
import { listFriendships, respondToFriendRequest, removeFriendship, sendFriendRequest } from "../api/friends";
import { createGroup, joinGroup, leaveGroup, listGroups } from "../api/groups";
import { Friendship, Group } from "../api/types";
import { Badge, Button, Card, Input, Label, PageHeader, Spinner } from "../components/ui";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Social() {
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [f, g] = await Promise.all([listFriendships(), listGroups()]);
    setFriendships(f);
    setGroups(g);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8 text-brand-600" />
      </div>
    );
  }

  const accepted = friendships.filter((f) => f.status === "accepted");
  const incoming = friendships.filter((f) => f.status === "pending" && f.direction === "incoming");
  const outgoing = friendships.filter((f) => f.status === "pending" && f.direction === "outgoing");

  return (
    <div>
      <PageHeader title="Friends & Groups" description="Add gym buddies and form training groups to share plans." />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <AddFriendCard onSent={load} />

          {incoming.length > 0 && (
            <Card className="p-6">
              <h2 className="font-semibold text-ink-900 mb-3">Friend requests</h2>
              <ul className="space-y-2">
                {incoming.map((f) => (
                  <li key={f.id} className="flex items-center justify-between text-sm">
                    <span className="text-ink-800">{f.friend.name}</span>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={async () => { await respondToFriendRequest(f.id, "accepted"); await load(); }}>
                        Accept
                      </Button>
                      <Button size="sm" variant="ghost" onClick={async () => { await respondToFriendRequest(f.id, "declined"); await load(); }}>
                        Decline
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="font-semibold text-ink-900 mb-3">Your training partners</h2>
            {accepted.length === 0 ? (
              <p className="text-sm text-ink-500">No gym buddies yet — send a request above.</p>
            ) : (
              <ul className="divide-y divide-ink-100">
                {accepted.map((f) => (
                  <li key={f.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-ink-800">{f.friend.name}</p>
                      <p className="text-xs text-ink-400">{f.friend.email}</p>
                    </div>
                    <button className="text-xs text-red-600 hover:underline" onClick={async () => { await removeFriendship(f.id); await load(); }}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {outgoing.length > 0 && (
              <>
                <p className="text-xs font-semibold text-ink-400 uppercase mt-4 mb-2">Pending sent</p>
                <ul className="space-y-1">
                  {outgoing.map((f) => (
                    <li key={f.id} className="text-sm text-ink-500 flex items-center justify-between">
                      {f.friend.name || f.friend.email}
                      <Badge tone="amber">Pending</Badge>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <CreateOrJoinGroupCard onChanged={load} />

          <Card className="p-6">
            <h2 className="font-semibold text-ink-900 mb-3">Your groups</h2>
            {groups.length === 0 ? (
              <p className="text-sm text-ink-500">Create or join a group to train together.</p>
            ) : (
              <div className="space-y-4">
                {groups.map((g) => (
                  <GroupCard key={g.id} group={g} onChanged={load} />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function AddFriendCard({ onSent }: { onSent: () => void }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await sendFriendRequest(email);
      setEmail("");
      setSuccess("Friend request sent!");
      onSent();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not send request"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="font-semibold text-ink-900 mb-3">Add a gym buddy</h2>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input type="email" required placeholder="friend@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" disabled={loading}>
          {loading ? "Sending…" : "Add"}
        </Button>
      </form>
      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mt-3">{error}</p>}
      {success && <p className="text-sm text-brand-700 bg-brand-50 rounded-lg px-3 py-2 mt-3">{success}</p>}
    </Card>
  );
}

function CreateOrJoinGroupCard({ onChanged }: { onChanged: () => void }) {
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await createGroup(name);
      setName("");
      onChanged();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create group"));
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await joinGroup(inviteCode);
      setInviteCode("");
      onChanged();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not join group"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="font-semibold text-ink-900 mb-3">Start or join a group</h2>
      <form onSubmit={handleCreate} className="flex gap-2 mb-3">
        <Input placeholder="New group name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" disabled={loading || !name}>
          Create
        </Button>
      </form>
      <form onSubmit={handleJoin} className="flex gap-2">
        <Input placeholder="Invite code" value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} />
        <Button type="submit" variant="secondary" disabled={loading || !inviteCode}>
          Join
        </Button>
      </form>
      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mt-3">{error}</p>}
    </Card>
  );
}

function GroupCard({ group, onChanged }: { group: Group; onChanged: () => void }) {
  const { user } = useAuth();
  const isOwner = group.ownerId === user?.id;

  return (
    <div className="border border-ink-100 rounded-xl p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-ink-900">{group.name}</p>
          <p className="text-xs text-ink-400">{group.members.length} member(s)</p>
        </div>
        <Badge tone="ink">{group.inviteCode}</Badge>
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {group.members.map((m) => (
          <li key={m.id} className="text-xs bg-ink-50 rounded-full px-2.5 py-1 text-ink-600">
            {m.user.name}
          </li>
        ))}
      </ul>
      {!isOwner && (
        <button
          className="text-xs text-red-600 hover:underline mt-3"
          onClick={async () => {
            await leaveGroup(group.id);
            onChanged();
          }}
        >
          Leave group
        </button>
      )}
    </div>
  );
}
