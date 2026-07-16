import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import Header from "../components/layout/Header";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import ErrorBanner from "../components/ui/ErrorBanner";
import SchemeCard from "../components/schemes/SchemeCard";
import SchemeDetailDrawer from "../components/schemes/SchemeDetailDrawer";
import { schemesAPI, savedSchemesAPI } from "../services/api";

const CATEGORIES = ["All", "Farmer", "Student", "Business", "Senior Citizen"];

export default function ExploreSchemes() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category");
  const [schemes, setSchemes] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : "All"
  );
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [schemesRes, savedRes] = await Promise.all([
          schemesAPI.getAll(),
          savedSchemesAPI.list().catch(() => ({ data: { data: [] } })),
        ]);
        if (cancelled) return;
        setSchemes(schemesRes.data);
        setSavedIds(new Set(savedRes.data.data.map((s) => s.schemeId)));
      } catch (err) {
        if (!cancelled) {
          setError(
            err.code === "ERR_NETWORK"
              ? "Can't reach the AI service (FastAPI on :8000). Is it running?"
              : "Couldn't load schemes right now."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return schemes.filter((s) => {
      const matchesCategory = category === "All" || s.category === category;
      const matchesQuery =
        !query.trim() ||
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.description.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [schemes, category, query]);

  async function toggleSave(scheme) {
    setSavingId(scheme.id);
    try {
      if (savedIds.has(scheme.id)) {
        const { data } = await savedSchemesAPI.list();
        const record = data.data.find((s) => s.schemeId === scheme.id);
        if (record) await savedSchemesAPI.remove(record._id);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(scheme.id);
          return next;
        });
      } else {
        await savedSchemesAPI.save({
          schemeId: scheme.id,
          schemeName: scheme.name,
          category: scheme.category,
          benefits: scheme.benefits,
        });
        setSavedIds((prev) => new Set(prev).add(scheme.id));
      }
    } catch {
      setError("Couldn't update saved schemes. Please try again.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <DashboardLayout>
      <Header title="Explore Schemes" subtitle="Browse the full government scheme catalog." />
      <div className="space-y-5 p-8">
        <ErrorBanner message={error} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              className="input-field pl-9"
              placeholder="Search schemes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  category === c ? "bg-primary-600 text-white" : "bg-white text-ink-600 border border-ink-200 hover:bg-ink-50"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Spinner label="Loading schemes…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No schemes found" description="Try a different search term or category." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                saved={savedIds.has(scheme.id)}
                savingId={savingId}
                onToggleSave={toggleSave}
                onOpen={setActive}
              />
            ))}
          </div>
        )}
      </div>

      <SchemeDetailDrawer
        scheme={active}
        saved={active ? savedIds.has(active.id) : false}
        onClose={() => setActive(null)}
        onToggleSave={toggleSave}
      />
    </DashboardLayout>
  );
}
