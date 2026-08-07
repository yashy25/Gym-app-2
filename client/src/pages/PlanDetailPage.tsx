import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, apiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { WorkoutPlan } from '../types';
import Spinner from '../components/Spinner';
import { IconTrash, IconUsers, IconSparkles } from '../components/icons';

export default function PlanDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data } = await api.get(`/plans/${id}`);
    setPlan(data.plan);
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-24"><Spinner className="h-8 w-8" /></div>;
  if (!plan) return <p className="text-ink-400">Plan not found.</p>;

  const myMembership = plan.members?.find((m) => m.user.id === user?.id);
  const isOwner = myMembership?.role === 'OWNER';

  function copyInvite() {
    navigator.clipboard.writeText(plan!.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function handleDelete() {
    if (!confirm('Delete this plan for everyone? This cannot be undone.')) return;
    setBusy(true);
    try {
      await api.delete(`/plans/${id}`);
      navigate('/plans');
    } catch (err) {
      setError(apiErrorMessage(err));
      setBusy(false);
    }
  }

  async function handleLeave() {
    if (!confirm('Leave this plan?')) return;
    setBusy(true);
    try {
      await api.delete(`/plans/${id}/members/${user!.id}`);
      navigate('/plans');
    } catch (err) {
      setError(apiErrorMessage(err));
      setBusy(false);
    }
  }

  async function handleRegenerateInvite() {
    setBusy(true);
    try {
      const { data } = await api.post(`/plans/${id}/regenerate-invite`);
      setPlan((p) => (p ? { ...p, inviteCode: data.inviteCode } : p));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{plan.name}</h1>
            {plan.isAiGenerated && (
              <span className="flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-medium text-brand-400">
                <IconSparkles className="h-3.5 w-3.5" /> AI generated
              </span>
            )}
          </div>
          {plan.description && <p className="mt-1 max-w-xl text-ink-400">{plan.description}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/log" state={{ planId: plan.id }} className="btn-primary">Log a visit</Link>
          {isOwner && <Link to={`/plans/${plan.id}/edit`} className="btn-secondary">Edit</Link>}
          {isOwner ? (
            <button onClick={handleDelete} disabled={busy} className="btn-danger">
              <IconTrash className="h-4 w-4" /> Delete
            </button>
          ) : (
            <button onClick={handleLeave} disabled={busy} className="btn-danger">Leave plan</button>
          )}
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-950/40 px-3 py-2 text-sm text-red-300">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {plan.days?.map((day, idx) => (
            <div key={day.id ?? idx} className="card p-6">
              <h2 className="mb-4 font-semibold text-white">{day.name}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-ink-500">
                      <th className="pb-2 font-medium">Exercise</th>
                      <th className="pb-2 font-medium">Sets</th>
                      <th className="pb-2 font-medium">Reps</th>
                      <th className="pb-2 font-medium">Rest</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-800">
                    {day.exercises.map((ex, exIdx) => (
                      <tr key={ex.id ?? exIdx}>
                        <td className="py-2.5 font-medium text-white">{ex.name}</td>
                        <td className="py-2.5 text-ink-300">{ex.sets}</td>
                        <td className="py-2.5 text-ink-300">{ex.reps}</td>
                        <td className="py-2.5 text-ink-300">{ex.restSeconds ? `${ex.restSeconds}s` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-white">
              <IconUsers className="h-4 w-4" /> Members ({plan.members?.length ?? 0})
            </h2>
            <div className="space-y-2">
              {plan.members?.map((m) => (
                <div key={m.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink-200">{m.user.name}{m.user.id === user?.id ? ' (you)' : ''}</span>
                  {m.role === 'OWNER' && <span className="text-xs text-brand-400">Owner</span>}
                </div>
              ))}
            </div>
          </div>

          {isOwner && (
            <div className="card p-6">
              <h2 className="mb-2 font-semibold text-white">Invite your gym buddies</h2>
              <p className="mb-3 text-sm text-ink-400">Share this code so they can join the plan.</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-center text-lg font-bold tracking-widest text-brand-400">
                  {plan.inviteCode}
                </code>
                <button onClick={copyInvite} className="btn-secondary shrink-0">{copied ? 'Copied!' : 'Copy'}</button>
              </div>
              <button onClick={handleRegenerateInvite} disabled={busy} className="mt-3 text-xs text-ink-500 hover:text-ink-300">
                Generate a new code
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
