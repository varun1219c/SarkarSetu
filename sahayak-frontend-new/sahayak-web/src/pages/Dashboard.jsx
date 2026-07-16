import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Compass,
  MessagesSquare,
  Bookmark,
  Gauge,
  ArrowRight,
  Sprout,
  GraduationCap,
  Briefcase,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import MatchRing from "../components/ui/MatchRing";
import { useAuth } from "../context/AuthContext";
import { eligibilityAPI, savedSchemesAPI } from "../services/api";
import Hero from "../assets/images/hero.jpg";
import Farmer from "../assets/images/farmer.jpg";
import Student from "../assets/images/student.jpg";
import Business from "../assets/images/business.jpg";
import Senior from "../assets/images/senior.jpg";

const CATEGORY_TILES = [
  {
    name: "Farmer",
    icon: Sprout,
    photo: Farmer,
    blurb: "Land, crop insurance & income support",
    accent: "from-green-700/80",
  },
  {
    name: "Student",
    icon: GraduationCap,
    photo: Student,
    blurb: "Scholarships & education aid",
    accent: "from-blue-700/80",
  },
  {
    name: "Business",
    icon: Briefcase,
    photo: Business,
    blurb: "Business loans & enterprise support",
    accent: "from-orange-700/80",
  },
  {
    name: "Senior Citizen",
    icon: HeartHandshake,
    photo: Senior,
    blurb: "Healthcare & pension schemes",
    accent: "from-purple-700/80",
  },
];

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Welcome Back";
}

export default function Dashboard() {
  const { user } = useAuth();

  const [matches, setMatches] = useState(null);
  const [savedCount, setSavedCount] = useState(null);
  const [loading, setLoading] = useState(true);

  const hasProfile = Boolean(user?.occupation);
  const topScore = matches?.[0]?.match_percent ?? null;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);

      const tasks = [
        savedSchemesAPI.list().catch(() => null),
      ];

      if (hasProfile) {
        tasks.push(
          eligibilityAPI
            .check({
              occupation: user.occupation,
              state: user.state || undefined,
              land_holding_acres: user.landHolding ?? undefined,
              annual_income: user.annualIncome ?? undefined,
              age: user.age ?? undefined,
            })
            .catch(() => null)
        );
      }

      const [savedRes, eligRes] = await Promise.all(tasks);

      if (cancelled) return;

      if (savedRes) {
        setSavedCount(savedRes.data.data.length);
      }

      if (eligRes) {
        setMatches(eligRes.data.overall_top_matches);
      }

      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [hasProfile, user]);

  return (
    <DashboardLayout>

      {/* ================= HERO ================= */}

      <div className="relative overflow-hidden rounded-b-3xl bg-slate-950 shadow-xl">

        <img
          src={Hero}
          alt="Government Scheme Assistant"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-emerald-900/60" />

        <div className="relative flex flex-col gap-8 px-10 py-12 lg:flex-row lg:items-center lg:justify-between">

          <div>

            <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-emerald-300">
              <Sparkles className="h-4 w-4" />
              {getGreeting()}
            </p>

            <h1 className="mt-3 text-4xl font-bold text-white lg:text-5xl">
              Welcome back, {user?.name?.split(" ")[0] || "User"} 👋
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-slate-200">
              Discover government schemes tailored to your profile,
              compare eligibility instantly, and get AI-powered
              guidance—all in one place.
            </p>

          </div>
                    {hasProfile && topScore !== null && (
            <div className="flex items-center gap-5 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md shadow-xl">

              <MatchRing
                percent={topScore}
                size={82}
                stroke={7}
                label="Best Match"
              />

              <div>

                <p className="text-xs uppercase tracking-widest text-emerald-300 font-semibold">
                  Recommended Scheme
                </p>

                <h3 className="mt-2 text-lg font-bold text-white">
                  {matches[0].scheme_name}
                </h3>

                <p className="mt-2 text-sm text-slate-300">
                  Based on your current profile, this is the
                  highest matching government scheme.
                </p>

              </div>

            </div>
          )}

        </div>

      </div>

      {/* ================= BODY ================= */}

      <div className="space-y-10 p-8">

        {/* Quick Links */}

        <div className="grid gap-5 md:grid-cols-3">

          <QuickLink
            to="/explore"
            icon={Compass}
            label="Explore Schemes"
            tint="bg-emerald-100 text-emerald-700"
          />

          <QuickLink
            to="/assistant"
            icon={MessagesSquare}
            label="Ask AI Assistant"
            tint="bg-sky-100 text-sky-700"
          />

          <QuickLink
            to="/saved"
            icon={Bookmark}
            label={
              savedCount !== null
                ? `${savedCount} Saved Scheme${
                    savedCount === 1 ? "" : "s"
                  }`
                : "Saved Schemes"
            }
            tint="bg-orange-100 text-orange-700"
          />

        </div>

        {/* ================= CATEGORY SECTION ================= */}

        <div>

          <div className="mb-5 flex items-center justify-between">

            <h2 className="text-2xl font-bold text-slate-900">
              Browse Categories
            </h2>

            <Link
              to="/explore"
              className="flex items-center gap-2 font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {CATEGORY_TILES.map(
              ({ name, icon: Icon, photo, blurb, accent }) => (

                <Link
                  key={name}
                  to={`/explore?category=${encodeURIComponent(name)}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
                >

                  <img
                    src={photo}
                    alt={name}
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />

                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${accent} via-black/20 to-transparent`}
                  />

                  <div className="absolute bottom-0 p-5">

                    <Icon className="mb-3 h-7 w-7 text-white" />

                    <h3 className="text-lg font-bold text-white">
                      {name}
                    </h3>

                    <p className="mt-1 text-sm text-white/90">
                      {blurb}
                    </p>

                  </div>

                </Link>

              )
            )}

          </div>

        </div>

        {/* ================= ELIGIBILITY ================= */}

        <div className="rounded-2xl bg-white p-7 shadow-lg">

          <div className="mb-6 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <Gauge className="h-6 w-6 text-emerald-600" />

              <h2 className="text-2xl font-bold text-slate-900">
                Your Top Matches
              </h2>

            </div>

            <Link
              to="/eligibility"
              className="flex items-center gap-2 font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Full Check
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>
                    {loading ? (

            <Spinner label="Finding the best schemes for you..." />

          ) : !hasProfile ? (

            <EmptyState
              icon={Gauge}
              title="Complete Your Profile"
              description="Add your occupation, state, income, age and land details to discover schemes you're eligible for."
              action={
                <Link
                  to="/eligibility"
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 font-semibold text-white transition hover:bg-emerald-700"
                >
                  Check Eligibility
                </Link>
              }
            />

          ) : matches?.length ? (

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

              {matches.map((match) => (

                <div
                  key={match.scheme_id}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl"
                >

                  <MatchRing
                    percent={match.match_percent}
                    size={70}
                    stroke={6}
                  />

                  <div className="min-w-0 flex-1">

                    <h3 className="truncate text-base font-bold text-slate-900">
                      {match.scheme_name}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {match.reasons?.[0]}
                    </p>

                    <div className="mt-4 flex items-center justify-between">

                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {match.match_percent}% Match
                      </span>

                      <Link
                        to={`/scheme/${match.scheme_id}`}
                        className="text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
                      >
                        View Details →
                      </Link>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          ) : (

            <EmptyState
              title="No Matching Schemes Found"
              description="We couldn't find any government schemes that match your current profile. Try updating your information."
            />

          )}

        </div>

        {/* ================= FEATURE STRIP ================= */}

        <div className="grid gap-5 lg:grid-cols-3">

          <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 p-6 text-white shadow-lg">

            <ShieldCheck className="mb-4 h-8 w-8" />

            <h3 className="text-xl font-bold">
              Trusted Eligibility
            </h3>

            <p className="mt-2 text-sm leading-6 text-green-100">
              Every recommendation is based on verified eligibility
              rules instead of AI assumptions.
            </p>

          </div>

          <div className="rounded-2xl bg-gradient-to-r from-blue-500 to-sky-600 p-6 text-white shadow-lg">

            <MessagesSquare className="mb-4 h-8 w-8" />

            <h3 className="text-xl font-bold">
              AI Assistant
            </h3>

            <p className="mt-2 text-sm leading-6 text-blue-100">
              Ask questions naturally in English, Telugu or Hindi
              and receive instant guidance.
            </p>

          </div>

          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 p-6 text-white shadow-lg">

            <Bookmark className="mb-4 h-8 w-8" />

            <h3 className="text-xl font-bold">
              Save Schemes
            </h3>

            <p className="mt-2 text-sm leading-6 text-orange-100">
              Bookmark schemes you like and access them anytime
              from your saved dashboard.
            </p>

          </div>

        </div>
                {/* ================= TRUST SECTION ================= */}

        <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-white to-slate-50 p-8 shadow-sm">

          <div className="grid gap-8 md:grid-cols-3">

            <div className="text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                <ShieldCheck className="h-8 w-8 text-emerald-600" />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                Reliable Recommendations
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Every recommendation follows government eligibility
                rules for accurate and transparent results.
              </p>

            </div>

            <div className="text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <MessagesSquare className="h-8 w-8 text-blue-600" />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                AI Powered Guidance
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Ask questions in English, Hindi or Telugu and get
                instant answers about schemes and documents.
              </p>

            </div>

            <div className="text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                <Bookmark className="h-8 w-8 text-orange-600" />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                Save & Compare
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Save your favourite government schemes and compare
                them whenever you want.
              </p>

            </div>

          </div>

        </div>

      </div>

    </DashboardLayout>

  );
}

/* ================= QUICK LINK COMPONENT ================= */

function QuickLink({
  to,
  icon: Icon,
  label,
  tint,
}) {
  return (
    <Link
      to={to}
      className="group flex items-center rounded-2xl bg-white p-5 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${tint}`}
      >
        <Icon className="h-6 w-6" />
      </div>

      <div className="ml-4 flex-1">

        <h3 className="font-semibold text-slate-900">
          {label}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Open section
        </p>

      </div>

      <ArrowRight className="h-5 w-5 text-slate-400 transition duration-300 group-hover:translate-x-1 group-hover:text-emerald-600" />

    </Link>
  );
}