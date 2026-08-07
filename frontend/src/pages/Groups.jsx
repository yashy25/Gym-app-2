import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, UserPlus, Search, Check, X } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input, { Label } from '../components/ui/Input';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => {
    client.get('/groups').then(({ data }) => setGroups(data.groups));
    client.get('/users/friends').then(({ data }) => {
      setFriends(data.friends);
      setPending(data.pendingRequests);
    });
  };

  useEffect(load, []);

  const createGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    await client.post('/groups', { name: newGroupName });
    setNewGroupName('');
    load();
  };

  const joinGroup = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    try {
      await client.post('/groups/join', { inviteCode: inviteCode.trim() });
      setInviteCode('');
      setMsg('Joined crew!');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not join');
    } finally {
      setTimeout(() => setMsg(''), 2500);
    }
  };

  const handleSearch = async (q) => {
    setSearch(q);
    if (q.length < 2) return setResults([]);
    const { data } = await client.get('/users/search', { params: { q } });
    setResults(data.users);
  };

  const sendRequest = async (userId) => {
    await client.post(`/users/friends/${userId}/request`);
    setResults((r) => r.filter((u) => u._id !== userId));
    setMsg('Friend request sent');
    setTimeout(() => setMsg(''), 2000);
  };

  const respond = async (userId, accept) => {
    await client.post(`/users/friends/${userId}/respond`, { accept });
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Crews &amp; Friends</h1>
        <p className="mt-1 text-sm text-ink-400">Team up with your gym buddies to share plans and cheer each other on.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Users size={16} className="text-ink-400" />
            <h2 className="text-sm font-semibold text-ink-200">Your crews</h2>
          </div>
          <div className="space-y-2">
            {groups.map((g) => (
              <Link
                key={g._id}
                to={`/groups/${g._id}`}
                className="flex items-center justify-between rounded-lg border border-ink-800 p-3 hover:border-brand-600/50"
              >
                <div>
                  <p className="text-sm font-medium text-ink-100">{g.name}</p>
                  <p className="text-xs text-ink-500">{g.members.length} members · invite code: {g.inviteCode}</p>
                </div>
              </Link>
            ))}
            {groups.length === 0 && <p className="text-sm text-ink-500">No crews yet.</p>}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <form onSubmit={createGroup} className="space-y-2">
              <Label htmlFor="newGroupName">Create a crew</Label>
              <div className="flex gap-2">
                <Input id="newGroupName" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="Crew name" />
                <Button type="submit" variant="secondary">
                  <Plus size={16} />
                </Button>
              </div>
            </form>
            <form onSubmit={joinGroup} className="space-y-2">
              <Label htmlFor="inviteCode">Join with a code</Label>
              <div className="flex gap-2">
                <Input id="inviteCode" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="Invite code" />
                <Button type="submit" variant="secondary">
                  Join
                </Button>
              </div>
            </form>
          </div>
          {msg && <p className="mt-2 text-xs text-accent-400">{msg}</p>}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <UserPlus size={16} className="text-ink-400" />
            <h2 className="text-sm font-semibold text-ink-200">Friends</h2>
          </div>

          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <Input className="pl-8" placeholder="Search people by name or email" value={search} onChange={(e) => handleSearch(e.target.value)} />
            {results.length > 0 && (
              <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-ink-700 bg-ink-900 shadow-xl">
                {results.map((u) => (
                  <div key={u._id} className="flex items-center justify-between px-3 py-2 text-sm">
                    <span>{u.name}</span>
                    <button onClick={() => sendRequest(u._id)} className="text-xs text-brand-400 hover:text-brand-300">
                      Add friend
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {pending.length > 0 && (
            <div className="mb-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Pending requests</p>
              {pending.map((req) => (
                <div key={req.from._id} className="flex items-center justify-between rounded-lg border border-ink-800 p-2.5">
                  <span className="text-sm text-ink-200">{req.from.name}</span>
                  <div className="flex gap-2">
                    <button onClick={() => respond(req.from._id, true)} className="text-accent-400 hover:text-accent-300">
                      <Check size={16} />
                    </button>
                    <button onClick={() => respond(req.from._id, false)} className="text-ink-500 hover:text-red-400">
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {friends.map((f) => (
              <div key={f._id} className="flex items-center gap-3 rounded-lg border border-ink-800 p-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold uppercase">
                  {f.name[0]}
                </div>
                <div>
                  <p className="text-sm text-ink-100">{f.name}</p>
                  <p className="text-xs text-ink-500">{f.fitnessGoal?.replace('_', ' ')}</p>
                </div>
              </div>
            ))}
            {friends.length === 0 && <p className="text-sm text-ink-500">No friends yet — search above to add some.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
