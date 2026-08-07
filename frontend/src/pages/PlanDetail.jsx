import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CalendarCheck, Trash2, Share2, Sparkles } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function PlanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const [friends, setFriends] = useState([]);
  const [sharing, setSharing] = useState(false);
  const [shareMsg, setShareMsg] = useState('');

  const load = () => client.get(`/workout-plans/${id}`).then(({ data }) => setPlan(data.plan));

  useEffect(() => {
    load();
    client.get('/users/friends').then(({ data }) => setFriends(data.friends));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!plan) return <p className="text-sm text-ink-500">Loading plan…</p>;

  const isOwner = plan.createdBy?._id === user?._id;

  const handleDelete = async () => {
    if (!confirm('Delete this workout plan?')) return;
    await client.delete(`/workout-plans/${id}`);
    navigate('/plans');
  };

  const handleShare = async (friendId) => {
    setSharing(true);
    try {
      await client.post(`/workout-plans/${id}/share`, { userIds: [friendId] });
      setShareMsg('Shared!');
      load();
    } finally {
      setSharing(false);
      setTimeout(() => setShareMsg(''), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-white">{plan.title}</h1>
            {plan.isAIGenerated && (
              <span className="flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-medium text-brand-300">
                <Sparkles size={12} /> AI generated
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-ink-400">{plan.description}</p>
          <p className="mt-1 text-xs text-ink-600">
            Created by {plan.createdBy?.name} · {plan.difficulty} · goal: {plan.goal?.replace('_', ' ')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            as={Link}
            to="/gym-log"
            state={{ planId: plan._id }}
            variant="secondary"
          >
            <CalendarCheck size={16} /> Log session
          </Button>
          {isOwner && (
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      </div>

      {isOwner && friends.length > 0 && (
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Share2 size={16} className="text-ink-400" />
            <h2 className="text-sm font-semibold text-ink-200">Share with a friend</h2>
            {shareMsg && <span className="text-xs text-accent-400">{shareMsg}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {friends.map((f) => {
              const alreadyShared = plan.sharedWith?.some((s) => s._id === f._id);
              return (
                <button
                  key={f._id}
                  disabled={sharing || alreadyShared}
                  onClick={() => handleShare(f._id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    alreadyShared
                      ? 'border-accent-600/40 bg-accent-500/10 text-accent-400'
                      : 'border-ink-700 text-ink-300 hover:border-brand-500 hover:text-brand-300'
                  }`}
                >
                  {alreadyShared ? '✓ ' : ''}
                  {f.name}
                </button>
              );
            })}
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {plan.days?.map((day, i) => (
          <Card key={i} className="p-5">
            <div className="mb-3 flex items-baseline gap-2">
              <h3 className="font-semibold text-ink-100">{day.day}</h3>
              {day.focus && <span className="text-sm text-ink-500">— {day.focus}</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-ink-500">
                    <th className="pb-2 pr-4">Exercise</th>
                    <th className="pb-2 pr-4">Sets</th>
                    <th className="pb-2 pr-4">Reps</th>
                    <th className="pb-2 pr-4">Rest</th>
                    <th className="pb-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-800">
                  {day.exercises?.map((ex, j) => (
                    <tr key={j}>
                      <td className="py-2 pr-4 font-medium text-ink-100">{ex.name}</td>
                      <td className="py-2 pr-4 text-ink-400">{ex.sets}</td>
                      <td className="py-2 pr-4 text-ink-400">{ex.reps}</td>
                      <td className="py-2 pr-4 text-ink-400">{ex.restSeconds}s</td>
                      <td className="py-2 text-ink-500">{ex.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
