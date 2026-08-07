import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPlan, listPlans } from "../api/plans";
import { WorkoutPlan } from "../api/types";
import { Badge, Button, Card, EmptyState, Input, Label, PageHeader, Spinner, Textarea } from "../components/ui";
import { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Plans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    listPlans()
      .then(setPlans)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Workout Plans"
        description="Build, share, and train from plans with your gym buddies."
        actions={
          <>
            <Link to="/app/ai-coach">
              <Button variant="secondary">Generate with AI</Button>
            </Link>
            <Button onClick={() => setShowCreate(true)}>New plan</Button>
          </>
        }
      />

      {showCreate && (
        <CreatePlanCard
          onCancel={() => setShowCreate(false)}
          onCreated={(plan) => {
            setShowCreate(false);
            navigate(`/app/plans/${plan.id}`);
          }}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8 text-brand-600" />
        </div>
      ) : plans.length === 0 ? (
        <Card>
          <EmptyState
            title="No plans yet"
            description="Create a plan manually or let the AI Coach build one from your goals."
            action={<Button onClick={() => setShowCreate(true)}>Create your first plan</Button>}
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <Link key={plan.id} to={`/app/plans/${plan.id}`}>
              <Card className="p-5 h-full hover:border-brand-300 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-ink-900">{plan.title}</h3>
                  {plan.isAiGenerated && <Badge>AI</Badge>}
                </div>
                {plan.description && <p className="text-sm text-ink-500 mt-1.5 line-clamp-2">{plan.description}</p>}
                <div className="flex items-center gap-3 mt-4 text-xs text-ink-400">
                  <span>{plan.days.length} days</span>
                  <span>·</span>
                  <span>{plan.ownerId === user?.id ? "Owned by you" : `Shared by ${plan.owner?.name ?? "a friend"}`}</span>
                  {plan.members.length > 0 && (
                    <>
                      <span>·</span>
                      <span>{plan.members.length} collaborator(s)</span>
                    </>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CreatePlanCard({ onCreated, onCancel }: { onCreated: (plan: WorkoutPlan) => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const plan = await createPlan({
        title,
        description: description || undefined,
        daysPerWeek,
        days: Array.from({ length: daysPerWeek }, (_, i) => ({
          dayOfWeek: i,
          label: `Day ${i + 1}`,
          order: i,
          exercises: [],
        })),
      });
      onCreated(plan);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not create plan"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 mb-6">
      <h2 className="font-semibold text-ink-900 mb-4">Create a plan</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Plan name</Label>
          <Input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Summer Push Pull Legs" />
        </div>
        <div>
          <Label htmlFor="description">Description (optional)</Label>
          <Textarea id="description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="w-40">
          <Label htmlFor="daysPerWeek">Training days</Label>
          <Input
            id="daysPerWeek"
            type="number"
            min={1}
            max={7}
            value={daysPerWeek}
            onChange={(e) => setDaysPerWeek(Math.min(7, Math.max(1, Number(e.target.value))))}
          />
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Creating…" : "Create plan"}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
