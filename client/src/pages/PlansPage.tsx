import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, apiErrorMessage } from '../api/client';
import { WorkoutPlan } from '../types';
import Spinner from '../components/Spinner';
import { IconPlus, IconSparkles, IconUsers } from '../components/icons';

export default function PlansPage() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteCode, setInviteCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  async function loadPlans() {
    const { data } = await api.get('/plans');
    setPlans(data.plans);
  }

  useEffect(() => {
    loadPlans().finally(() => setLoading(false));
  }, []);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setJoinError(null);
    setJoining(true);
    try {
      await api.post('/plans/join', { inviteCode: inviteCode.trim() });
      setInviteCode('');
      await loadPlans();
    } catch (err) {
      setJoinError(apiErrorMessage(err));
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Workout plans</h1>
          <p className="mt-1 text-ink-400">Build a plan, share it with your gym buddies, or join theirs.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/ai-generator" className="btn-secondary">
            <IconSparkles className="h-4 w-4" /> AI generate
          </Link>
          <Link to="/plans/new" className="btn-primary">
            <IconPlus className="h-4 w-4" /> New plan
          </Link>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 font-semibold text-white">Join a buddy's plan</h2>
        <form onSubmit={handleJoin} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label className="label" htmlFor="inviteCode">Invite code</label>
            <input
              id="inviteCode"
              className="input uppercase tracking-widest"
              placeholder="e.g. 7XQK2PA"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              required
            />
          </div>
          <button type="submit" disabled={joining} className="btn-primary">
            {joining ? <Spinner className="h-4 w-4 border-ink-950/40 border-t-ink-950" /> : 'Join plan'}
          </button>
        </form>
        {joinError && <p className="mt-3 text-sm text-red-400">{joinError}</p>}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner className="h-8 w-8" /></div>
      ) : plans.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-ink-300">No plans yet — create one or ask a buddy for their invite code.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link key={plan.id} to={`/plans/${plan.id}`} className="card flex flex-col p-5 transition hover:border-brand-500/40">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-semibold text-white">{plan.name}</h3>
                {plan.isAiGenerated && (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-brand-500/15 px-2 py-0.5 text-xs font-medium text-brand-400">
                    <IconSparkles className="h-3 w-3" /> AI
                  </span>
                )}
              </div>
              {plan.description && <p className="mb-3 line-clamp-2 text-sm text-ink-400">{plan.description}</p>}
              <div className="mt-auto flex items-center justify-between pt-3 text-sm text-ink-400">
                <span>{plan._count?.days ?? 0} days/week</span>
                <span className="flex items-center gap-1">
                  <IconUsers className="h-3.5 w-3.5" /> {plan._count?.members ?? 1}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
