import { useState } from "react";
import { Gauge } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import Header from "../components/layout/Header";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import ErrorBanner from "../components/ui/ErrorBanner";
import MatchRing from "../components/ui/MatchRing";
import { useAuth } from "../context/AuthContext";
import { eligibilityAPI } from "../services/api";

export default function EligibilityCheck() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    occupation: user?.occupation || "",
    state: user?.state || "",
    land_holding_acres: user?.landHolding ?? "",
    annual_income: user?.annualIncome ?? "",
    age: user?.age ?? "",
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        occupation: form.occupation,
        state: form.state || undefined,
        land_holding_acres: form.land_holding_acres === "" ? undefined : Number(form.land_holding_acres),
        annual_income: form.annual_income === "" ? undefined : Number(form.annual_income),
        age: form.age === "" ? undefined : Number(form.age),
      };
      const { data } = await eligibilityAPI.check(payload);
      setResults(data.overall_top_matches);
    } catch {
      setError("Couldn't reach the eligibility engine (FastAPI on :8000). Is it running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <Header title="Eligibility Check" subtitle="Rule-based scoring across every scheme in the catalog — no AI guesswork." />
      <div className="grid gap-6 p-8 lg:grid-cols-[380px_1fr]">
        <form onSubmit={handleSubmit} className="card h-fit space-y-4 p-6">
          <ErrorBanner message={error} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">
              Occupation <span className="text-red-500">*</span>
            </label>
            <input
              required
              className="input-field"
              placeholder="farmer, student, business…"
              value={form.occupation}
              onChange={(e) => update("occupation", e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">State</label>
            <input className="input-field" value={form.state} onChange={(e) => update("state", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Age</label>
              <input type="number" min={0} className="input-field" value={form.age} onChange={(e) => update("age", e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-700">Land (acres)</label>
              <input type="number" min={0} step="0.1" className="input-field" value={form.land_holding_acres} onChange={(e) => update("land_holding_acres", e.target.value)} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Annual income (₹)</label>
            <input type="number" min={0} className="input-field" value={form.annual_income} onChange={(e) => update("annual_income", e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Gauge className="h-4 w-4" />
            {loading ? "Scoring…" : "Check eligibility"}
          </button>
        </form>

        <div>
          {loading ? (
            <Spinner label="Scoring schemes…" />
          ) : !results ? (
            <EmptyState
              icon={Gauge}
              title="Fill in the form to see your matches"
              description="Only occupation is required — add more details for a more precise score."
            />
          ) : results.length === 0 ? (
            <EmptyState title="No matching schemes" description="No scheme in the catalog scored above 0% for this profile." />
          ) : (
            <div className="space-y-4">
              {results.map((r) => (
                <div key={r.scheme_id} className="card flex items-start gap-5 p-5">
                  <MatchRing percent={r.match_percent} size={72} stroke={7} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-semibold text-ink-900">{r.scheme_name}</h3>
                    <ul className="mt-2 space-y-1">
                      {r.reasons.map((reason, i) => (
                        <li key={i} className="text-sm text-ink-500">
                          • {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
