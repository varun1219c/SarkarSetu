const CATEGORY_STYLES = {
  Farmer: "bg-primary-50 text-primary-700",
  Student: "bg-blue-50 text-blue-700",
  Business: "bg-saffron-50 text-saffron-700",
  "Senior Citizen": "bg-purple-50 text-purple-700",
};

export default function CategoryBadge({ category }) {
  const style = CATEGORY_STYLES[category] || "bg-ink-100 text-ink-600";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>
      {category}
    </span>
  );
}
