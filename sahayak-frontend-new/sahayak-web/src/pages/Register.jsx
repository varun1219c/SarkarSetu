import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Landmark, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ErrorBanner from "../components/ui/ErrorBanner";

const GENDERS = ["Male", "Female", "Other"];
const CATEGORIES = ["General", "OBC", "SC", "ST", "EWS"];

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  age: "",
  gender: "",
  occupation: "",
  state: "",
  district: "",
  annualIncome: "",
  category: "",
  isDisabled: false,
  landHolding: "",
};

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Matches the User mongoose schema exactly — numeric fields only sent
    // when filled, so Mongoose doesn't choke on empty strings.
    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone || undefined,
      age: form.age ? Number(form.age) : undefined,
      gender: form.gender || undefined,
      occupation: form.occupation || undefined,
      state: form.state || undefined,
      district: form.district || undefined,
      annualIncome: form.annualIncome ? Number(form.annualIncome) : undefined,
      category: form.category || undefined,
      isDisabled: form.isDisabled,
      landHolding: form.landHolding ? Number(form.landHolding) : undefined,
    };

    const result = await register(payload);
    if (result.success) navigate("/", { replace: true });
    else setError(result.message);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white">
            <Landmark className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">Create your account</h1>
          <p className="mt-1 text-sm text-ink-500">
            Profile details help the eligibility engine find schemes you actually qualify for.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-6 p-6">
          <ErrorBanner message={error} />

          <section className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Account</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required>
                <input required className="input-field" value={form.name} onChange={(e) => update("name", e.target.value)} />
              </Field>
              <Field label="Email" required>
                <input type="email" required className="input-field" value={form.email} onChange={(e) => update("email", e.target.value)} />
              </Field>
              <Field label="Password" required>
                <input type="password" required minLength={6} className="input-field" value={form.password} onChange={(e) => update("password", e.target.value)} />
              </Field>
              <Field label="Phone">
                <input className="input-field" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="space-y-4 border-t border-ink-100 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Profile — used for scheme matching
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Age">
                <input type="number" min={0} className="input-field" value={form.age} onChange={(e) => update("age", e.target.value)} />
              </Field>
              <Field label="Gender">
                <select className="input-field" value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                  <option value="">Select…</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </Field>
              <Field label="Occupation" hint="e.g. farmer, student, business, salaried">
                <input className="input-field" value={form.occupation} onChange={(e) => update("occupation", e.target.value)} />
              </Field>
              <Field label="Category">
                <select className="input-field" value={form.category} onChange={(e) => update("category", e.target.value)}>
                  <option value="">Select…</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="State">
                <input className="input-field" value={form.state} onChange={(e) => update("state", e.target.value)} />
              </Field>
              <Field label="District">
                <input className="input-field" value={form.district} onChange={(e) => update("district", e.target.value)} />
              </Field>
              <Field label="Annual income (₹)">
                <input type="number" min={0} className="input-field" value={form.annualIncome} onChange={(e) => update("annualIncome", e.target.value)} />
              </Field>
              <Field label="Land holding (acres)">
                <input type="number" min={0} step="0.1" className="input-field" value={form.landHolding} onChange={(e) => update("landHolding", e.target.value)} />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-600">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-ink-300 text-primary-600 focus:ring-primary-400"
                checked={form.isDisabled}
                onChange={(e) => update("isDisabled", e.target.checked)}
              />
              I identify as a person with a disability
            </label>
          </section>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, hint, required, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}
