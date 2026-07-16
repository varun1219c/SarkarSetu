import { useEffect, useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import Header from "../components/layout/Header";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import ErrorBanner from "../components/ui/ErrorBanner";
import CategoryBadge from "../components/ui/CategoryBadge";
import { savedSchemesAPI } from "../services/api";

export default function SavedSchemes() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    savedSchemesAPI
      .list()
      .then(({ data }) => setItems(data.data))
      .catch(() => setError("Couldn't load saved schemes."))
      .finally(() => setLoading(false));
  }, []);

  async function handleRemove(id) {
    setRemovingId(id);
    try {
      await savedSchemesAPI.remove(id);
      setItems((prev) => prev.filter((s) => s._id !== id));
    } catch {
      setError("Couldn't remove that scheme. Please try again.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <DashboardLayout>
      <Header title="Saved Schemes" subtitle="Schemes you've bookmarked for later." />
      <div className="space-y-5 p-8">
        <ErrorBanner message={error} />
        {loading ? (
          <Spinner label="Loading saved schemes…" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Nothing saved yet"
            description="Save schemes from the Explore page to find them here later."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => (
              <div key={s._id} className="card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <CategoryBadge category={s.category} />
                  <button
                    onClick={() => handleRemove(s._id)}
                    disabled={removingId === s._id}
                    className="rounded-lg p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="font-display text-base font-semibold text-ink-900">{s.schemeName}</h3>
                <p className="text-sm font-medium text-primary-700">{s.benefits}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
