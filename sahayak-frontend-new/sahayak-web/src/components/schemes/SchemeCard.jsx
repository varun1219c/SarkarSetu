import { Bookmark, BookmarkCheck, ExternalLink } from "lucide-react";
import CategoryBadge from "../ui/CategoryBadge";

export default function SchemeCard({ scheme, saved, onToggleSave, onOpen, savingId }) {
  const isSaving = savingId === scheme.id;

  return (
    <div className="card flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <CategoryBadge category={scheme.category} />
        <button
          onClick={() => onToggleSave(scheme)}
          disabled={isSaving}
          title={saved ? "Remove from saved" : "Save this scheme"}
          className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-50 hover:text-primary-600 disabled:opacity-50"
        >
          {saved ? <BookmarkCheck className="h-5 w-5 text-primary-600" /> : <Bookmark className="h-5 w-5" />}
        </button>
      </div>

      <button onClick={() => onOpen(scheme)} className="text-left">
        <h3 className="font-display text-base font-semibold text-ink-900">{scheme.name}</h3>
        <p className="mt-1.5 line-clamp-3 text-sm text-ink-500">{scheme.description}</p>
      </button>

      <div className="mt-1 flex items-center justify-between border-t border-ink-100 pt-3">
        <p className="text-sm font-medium text-primary-700">{scheme.benefits}</p>
        <button
          onClick={() => onOpen(scheme)}
          className="flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-primary-600"
        >
          Details <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
