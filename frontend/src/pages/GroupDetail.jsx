import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Copy, Flame } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';

export default function GroupDetail() {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [feed, setFeed] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    client.get(`/groups/${id}`).then(({ data }) => setGroup(data.group));
    client.get(`/gym-logs/group/${id}`).then(({ data }) => setFeed(data.logs));
  }, [id]);

  if (!group) return <p className="text-sm text-ink-500">Loading crew…</p>;

  const copyCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">{group.name}</h1>
          <p className="mt-1 text-sm text-ink-400">{group.members.length} members</p>
        </div>
        <button
          onClick={copyCode}
          className="flex items-center gap-2 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:border-brand-500"
        >
          <Copy size={14} /> {copied ? 'Copied!' : `Invite code: ${group.inviteCode}`}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink-200">Members</h2>
          <div className="space-y-2">
            {group.members.map((m) => (
              <div key={m._id} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold uppercase">
                  {m.name[0]}
                </div>
                <div>
                  <p className="text-sm text-ink-100">{m.name}</p>
                  <p className="text-xs text-ink-500">{m.fitnessGoal?.replace('_', ' ')}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-ink-200">Crew activity feed</h2>
          {feed.length === 0 ? (
            <p className="text-sm text-ink-500">No check-ins from this crew yet.</p>
          ) : (
            <div className="space-y-2">
              {feed.map((log) => (
                <div key={log._id} className="flex items-center justify-between rounded-lg border border-ink-800 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-700 text-xs font-semibold uppercase">
                      {log.user.name[0]}
                    </div>
                    <div>
                      <p className="text-sm text-ink-100">
                        <span className="font-medium">{log.user.name}</span> logged{' '}
                        {log.dayFocus || log.workoutPlan?.title || 'a workout'}
                      </p>
                      <p className="text-xs text-ink-500">{new Date(log.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-energy-400">
                    <Flame size={12} /> {log.caloriesBurned || 0} kcal
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Link to="/plans" className="text-sm text-brand-400 hover:text-brand-300">
        Share a workout plan with this crew →
      </Link>
    </div>
  );
}
