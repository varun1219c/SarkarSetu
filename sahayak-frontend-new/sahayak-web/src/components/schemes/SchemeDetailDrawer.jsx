import { useEffect } from "react";
import { X, Bookmark, BookmarkCheck, ExternalLink, FileCheck2 } from "lucide-react";
import CategoryBadge from "../ui/CategoryBadge";
import farmerImg from "../../assets/images/farmer.jpg";
import studentImg from "../../assets/images/student.jpg";
import businessImg from "../../assets/images/business.jpg";
import seniorImg from "../../assets/images/senior.jpg";
import heroImg from "../../assets/images/hero.jpg";

// Per-category theming — tints the drawer and supplies the fallback
// hero image used when a scheme has no specific image of its own.
const CATEGORY_THEME = {
  Farmer: {
    tint: "bg-primary-50/70",
    panelBg: "bg-primary-50/40",
    chip: "bg-primary-600",
    accentBg: "bg-primary-50",
    accentText: "text-primary-700",
    ring: "ring-primary-200",
    image: farmerImg,
  },
  Student: {
    tint: "bg-blue-50/70",
    panelBg: "bg-blue-50/40",
    chip: "bg-blue-600",
    accentBg: "bg-blue-50",
    accentText: "text-blue-700",
    ring: "ring-blue-200",
    image: studentImg,
  },
  Business: {
    tint: "bg-saffron-50/70",
    panelBg: "bg-saffron-50/40",
    chip: "bg-saffron-600",
    accentBg: "bg-saffron-50",
    accentText: "text-saffron-700",
    ring: "ring-saffron-200",
    image: businessImg,
  },
  "Senior Citizen": {
    tint: "bg-purple-50/70",
    panelBg: "bg-purple-50/40",
    chip: "bg-purple-600",
    accentBg: "bg-purple-50",
    accentText: "text-purple-700",
    ring: "ring-purple-200",
    image: seniorImg,
  },
};

const DEFAULT_THEME = {
  tint: "bg-ink-50/70",
  panelBg: "bg-ink-50/40",
  chip: "bg-ink-600",
  accentBg: "bg-ink-50",
  accentText: "text-ink-700",
  ring: "ring-ink-200",
  image: heroImg,
};

// Per-scheme image overrides. Key by scheme id (preferred) or exact name.
// Add an import above and a line here to give any scheme its own image.
const SCHEME_IMAGES = {
  // "pm-kisan": pmKisanImg,
  // "PM Kisan Samman Nidhi": pmKisanImg,
};

export default function SchemeDetailDrawer({ scheme, saved, onClose, onToggleSave }) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!scheme) return null;

  const theme = CATEGORY_THEME[scheme.category] || DEFAULT_THEME;
  // Per-scheme override wins; otherwise fall back to the category image.
  const image = SCHEME_IMAGES[scheme.id] || SCHEME_IMAGES[scheme.name] || theme.image;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink-900/40" onClick={onClose}>
      <div
        className={`h-full w-full max-w-lg overflow-y-auto shadow-pop animate-fade-in-up ${theme.tint}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero image, chosen per-scheme (falls back to the category image) */}
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <img
            src={image}
            alt={scheme.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/10 to-transparent" />

          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 rounded-lg bg-white/90 p-1.5 text-ink-700 hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-3 left-4">
            <CategoryBadge category={scheme.category} />
          </div>
        </div>

        <div className="p-6">
          <h2 className="font-display text-2xl font-semibold text-ink-900">{scheme.name}</h2>
          <p className="mt-1 text-sm text-ink-400">{scheme.ministry}</p>

          <p className="mt-4 text-sm leading-relaxed text-ink-600">{scheme.description}</p>

          <div className={`mt-5 rounded-xl px-4 py-3 ${theme.accentBg}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${theme.accentText}`}>Benefit</p>
            <p className="mt-1 text-sm font-medium text-ink-800">{scheme.benefits}</p>
          </div>

          {scheme.documents_required?.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                <FileCheck2 className={`h-4 w-4 ${theme.accentText}`} /> Documents required
              </p>
              <ul className="space-y-1.5">
                {scheme.documents_required.map((doc) => (
                  <li key={doc} className="text-sm text-ink-600">
                    • {doc}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {scheme.how_to_apply?.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-ink-900">How to apply</p>
              <ol className="space-y-1.5">
                {scheme.how_to_apply.map((step, i) => (
                  <li key={i} className="text-sm text-ink-600">
                    <span className="font-semibold text-ink-400">{i + 1}.</span> {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className={`mt-6 rounded-xl2 p-4 ${theme.panelBg}`}>
            <div className="flex gap-3">
              <button onClick={() => onToggleSave(scheme)} className={saved ? "btn-secondary flex-1" : "btn-primary flex-1"}>
                {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? "Saved" : "Save scheme"}
              </button>
              {scheme.official_website && (
                <a href={scheme.official_website} target="_blank" rel="noreferrer" className="btn-secondary flex-1">
                  Official site <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
