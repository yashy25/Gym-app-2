import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Sparkles, Users } from 'lucide-react';
import client from '../api/client';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function WorkoutPlans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client
      .get('/workout-plans')
      .then(({ data }) => setPlans(data.plans))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Workout Plans</h1>
          <p className="mt-1 text-sm text-ink-400">Plans you&apos;ve created, that were shared with you, or built by AI.</p>
        </div>
        <div className="flex gap-3">
          <Button as={Link} to="/plans/new" variant="secondary">
            <Plus size={16} /> New plan
          </Button>
          <Button as={Link} to="/ai-generator">
            <Sparkles size={16} /> AI generate
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-ink-500">Loading plans…</p>
      ) : plans.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-medium text-ink-200">No workout plans yet</p>
          <p className="mt-1 text-sm text-ink-500">Create your first plan or let our AI build one in seconds.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Button as={Link} to="/plans/new" variant="secondary">
              Create manually
            </Button>
            <Button as={Link} to="/ai-generator">
              <Sparkles size={16} /> Generate with AI
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Link key={plan._id} to={`/plans/${plan._id}`}>
              <Card className="h-full p-5 transition hover:border-brand-600/50">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-ink-100">{plan.title}</h3>
                  {plan.isAIGenerated && (
                    <span className="shrink-0 rounded-full bg-brand-500/15 px-2 py-0.5 text-[11px] font-medium text-brand-300">
                      AI
                    </span>
                  )}
                </div>
                <p className="line-clamp-2 text-sm text-ink-500">{plan.description || 'No description'}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-ink-500">
                  <span>{plan.days?.length || 0} training days</span>
                  <span className="capitalize">{plan.difficulty}</span>
                </div>
                {plan.group && (
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-accent-400">
                    <Users size={12} /> {plan.group.name}
                  </div>
                )}
                {plan.createdBy?._id !== user?._id && (
                  <p className="mt-3 text-xs text-ink-600">Shared by {plan.createdBy?.name}</p>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
