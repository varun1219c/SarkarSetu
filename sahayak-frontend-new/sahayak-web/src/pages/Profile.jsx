import { UserRound } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import Header from "../components/layout/Header";
import { useAuth } from "../context/AuthContext";

const FIELDS = [
  ["Name", "name"],
  ["Email", "email"],
  ["Phone", "phone"],
  ["Age", "age"],
  ["Gender", "gender"],
  ["Occupation", "occupation"],
  ["State", "state"],
  ["District", "district"],
  ["Category", "category"],
  ["Annual income", "annualIncome"],
  ["Land holding (acres)", "landHolding"],
];

export default function Profile() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <Header title="Profile" subtitle="Your account details, as stored in Mongo." />
      <div className="max-w-2xl p-8">
        <div className="card p-6">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-xl font-semibold text-primary-700">
              {(user?.name || "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-ink-900">{user?.name}</p>
              <p className="text-sm text-ink-500">{user?.email}</p>
            </div>
          </div>

          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {FIELDS.map(([label, key]) => (
              <div key={key}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</dt>
                <dd className="mt-0.5 text-sm text-ink-800">
                  {user?.[key] === undefined || user?.[key] === null || user?.[key] === "" ? (
                    <span className="text-ink-300">—</span>
                  ) : (
                    String(user[key])
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-6 flex items-start gap-2 rounded-xl bg-ink-50 p-3 text-xs text-ink-500">
            <UserRound className="mt-0.5 h-4 w-4 shrink-0" />
            Profile editing isn't available yet — the API only exposes GET /api/auth/profile today.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
